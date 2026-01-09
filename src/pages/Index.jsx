import { useState, useEffect, useCallback, Suspense, lazy, useRef } from "react";
import { useNavigate } from "react-router-dom";
import ChatSidebar from "@/components/chat/ChatSidebar";
const ChatWindow = lazy(() => import("@/components/chat/ChatWindow"));
const ChatInput = lazy(() => import("@/components/chat/ChatInput"));
import { Skeleton } from "@/components/ui/skeleton";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

// Sample bot responses for demo
const botResponses = [
    "That's a great question! Let me think about that for a moment...",
    "I understand what you're asking. Here's my perspective on this...",
    "Interesting! Based on my analysis, I would suggest considering a few options.",
    "Thanks for sharing that with me. I'd be happy to help you explore this further.",
    "I see what you mean. Let me break this down into simpler terms for you.",
];

const Index = () => {
    const { user, isLoading, request } = useAuth();
    const navigate = useNavigate();
    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [isTyping, setIsTyping] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(true);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const typingTimeoutRef = useRef(null);

    // Redirect if not logged in
    useEffect(() => {
        if (!isLoading && !user) {
            navigate("/auth");
        }
    }, [user, isLoading, navigate]);

    // Initialize theme from localStorage or system preference
    useEffect(() => {
        try {
            const stored = localStorage.getItem("theme");
            if (stored === "dark") {
                setIsDarkMode(true);
                document.documentElement.classList.add("dark");
            } else if (stored === "light") {
                setIsDarkMode(false);
                document.documentElement.classList.remove("dark");
            } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
                setIsDarkMode(true);
                document.documentElement.classList.add("dark");
            } else {
                setIsDarkMode(false);
                document.documentElement.classList.remove("dark");
            }
        } catch (e) {
            document.documentElement.classList.add("dark");
            setIsDarkMode(true);
        }
    }, []);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    const toggleTheme = () => {
        setIsDarkMode((prev) => {
            const next = !prev;
            try {
                localStorage.setItem("theme", next ? "dark" : "light");
            } catch (e) {}
            document.documentElement.classList.toggle("dark", next);
            return next;
        });
    };

    // Remove demo "New Chat" entries (title exactly 'New Chat' and no messages)
    const removeAllNewChats = async (list) => {
        try {
            const candidates = (list || chats || []).filter((c) => (String(c.title || '').trim() === 'New Chat') && (!Array.isArray(c.messages) || c.messages.length === 0));
            if (!candidates.length) return;
            // remove from server (fire-and-forget) and UI
            candidates.forEach((c) => {
                const id = c._id || c.id;
                if (id) request(`/api/chats/${id}`, { method: 'DELETE' }).catch(() => {});
            });
            setChats((prev) => prev.filter((c) => !candidates.some((d) => (d._id || d.id) === (c._id || c.id))));
            // clear activeChat if it was one of the removed
            setActiveChat((cur) => (candidates.some((d) => (d._id || d.id) === cur) ? null : cur));
        } catch (e) {
            console.error('Error removing demo chats', e);
        }
    };

    const createNewChat = useCallback(async (title = null) => {
        // create on server
        try {
            const chatTitle = title || 'New Chat';
            const res = await request('/api/chats', { method: 'POST', body: JSON.stringify({ title: chatTitle }) });
            if (res.error) {
                console.error('Create chat error', res.error);
                return null;
            }
            const chat = res.data;
            // normalize id field so client code can rely on `chat.id`
            const normalized = { ...chat, id: chat._id || chat.id, messages: chat.messages || [] };
            setChats((prev) => [normalized, ...prev]);
            setActiveChat(normalized.id);
            setIsMobileMenuOpen(false);
            return normalized;
        } catch (e) {
            console.error('Error creating chat:', e);
            return null;
        }
    }, [request]);

    const startNewChat = useCallback(() => {
        // When "New Chat" button is clicked, just clear the active chat
        // User will start typing and a new chat will be created automatically
        setActiveChat(null);
        setIsMobileMenuOpen(false);
    }, []);

    const deleteAllChats = useCallback(async () => {
        // Delete all chats from the server
        try {
            console.log('Deleting all chats...');
            const res = await request('/api/chats', { method: 'DELETE' });
            
            console.log('Delete response:', res);
            
            if (res?.error) {
                console.error('Delete all chats error:', res.error);
                return false;
            }
            
            // Clear the chats from state
            setChats([]);
            setActiveChat(null);
            console.log('All chats deleted successfully');
            return true;
        } catch (e) {
            console.error('Error deleting all chats:', e);
            return false;
        }
    }, [request]);

    const stopTyping = useCallback(() => {
        // Cancel the pending bot response
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
        setIsTyping(false);
    }, []);

    const selectChat = (id) => {
        setActiveChat(id);
        setIsMobileMenuOpen(false);
    };

    const deleteChat = async (id) => {
        try {
            const res = await request(`/api/chats/${id}`, { method: 'DELETE' });
            if (res.error) {
                console.error('Delete chat error', res.error);
                return;
            }
            setChats((prev) => prev.filter((chat) => (chat._id || chat.id) !== id));
            if (activeChat === id) {
                setActiveChat(chats.length > 1 ? chats.find((c) => (c._id || c.id) !== id)?._id || chats.find((c) => (c._id || c.id) !== id)?.id || null : null);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const renameChat = (id, newTitle) => {
        setChats((prev) =>
            prev.map((chat) =>
                (chat._id || chat.id) === id ? { ...chat, title: newTitle } : chat
            )
        );
    };

    const editMessage = async (messageId, newContent) => {
        // Stop any current AI response
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
        setIsTyping(false);

        // Update the message content
        setChats((prev) =>
            prev.map((chat) => {
                if ((chat._id || chat.id) === activeChat) {
                    const updatedMessages = chat.messages.map((msg) =>
                        msg.id === messageId ? { ...msg, content: newContent } : msg
                    );
                    return { ...chat, messages: updatedMessages };
                }
                return chat;
            })
        );

        // Find the index of the edited message
        const currentChat = chats.find((chat) => (chat._id || chat.id) === activeChat);
        if (!currentChat) return;

        const messageIndex = currentChat.messages.findIndex((msg) => msg.id === messageId);
        if (messageIndex === -1) return;

        // Find and remove the next AI response (if it exists)
        const nextMessageIndex = messageIndex + 1;
        if (nextMessageIndex < currentChat.messages.length && !currentChat.messages[nextMessageIndex].isUser) {
            setChats((prev) =>
                prev.map((chat) => {
                    if ((chat._id || chat.id) === activeChat) {
                        const updatedMessages = chat.messages.filter((_, idx) => idx !== nextMessageIndex);
                        return { ...chat, messages: updatedMessages };
                    }
                    return chat;
                })
            );
        }

        // Generate new AI response
        setIsTyping(true);
        typingTimeoutRef.current = setTimeout(() => {
            const botMessage = {
                id: crypto.randomUUID(),
                content: botResponses[Math.floor(Math.random() * botResponses.length)],
                isUser: false,
                timestamp: new Date(),
            };

            setChats((prev) =>
                prev.map((chat) => {
                    if ((chat._id || chat.id) === activeChat) {
                        return {
                            ...chat,
                            messages: [...chat.messages, botMessage],
                        };
                    }
                    return chat;
                })
            );
            setIsTyping(false);
            typingTimeoutRef.current = null;
        }, 1500 + Math.random() * 1000);
    };

    const sendMessage = async (content) => {
        let chatId = activeChat;
        
        // Create a new chat if none is active
        if (!chatId) {
            const newChat = await createNewChat(content.slice(0, 30) + "...");
            if (!newChat || !newChat.id) {
                console.error('Failed to create new chat');
                return;
            }
            chatId = newChat.id;
        }

        const userMessage = {
            id: crypto.randomUUID(),
            content,
            isUser: true,
            timestamp: new Date(),
        };

        // Update chat with user message
        setChats((prev) =>
            prev.map((chat) => {
                if ((chat._id || chat.id) === chatId) {
                    const updatedMessages = [...(chat.messages || []), userMessage];
                    return {
                        ...chat,
                        messages: updatedMessages,
                    };
                }
                return chat;
            })
        );

        // Call backend AI endpoint (proxies to Gemini / Generative Language)
        setIsTyping(true);
        try {
            const res = await request('/api/ai', { method: 'POST', body: JSON.stringify({ prompt: content }) });
            let aiText = '';
            if (res?.error) {
                console.error('AI request error', res.error);
                aiText = botResponses[Math.floor(Math.random() * botResponses.length)];
            } else {
                aiText = res.data?.text || res.data?.raw?.output?.[0]?.content?.[0]?.text || botResponses[Math.floor(Math.random() * botResponses.length)];
            }

            const botMessage = {
                id: crypto.randomUUID(),
                content: aiText,
                isUser: false,
                timestamp: new Date(),
            };

            setChats((prev) =>
                prev.map((chat) => {
                    if ((chat._id || chat.id) === chatId) {
                        return {
                            ...chat,
                            messages: [...(chat.messages || []), botMessage],
                        };
                    }
                    return chat;
                })
            );
        } catch (e) {
            console.error('AI call failed', e);
            const botMessage = {
                id: crypto.randomUUID(),
                content: botResponses[Math.floor(Math.random() * botResponses.length)],
                isUser: false,
                timestamp: new Date(),
            };
            setChats((prev) =>
                prev.map((chat) => {
                    if ((chat._id || chat.id) === chatId) {
                        return {
                            ...chat,
                            messages: [...(chat.messages || []), botMessage],
                        };
                    }
                    return chat;
                })
            );
        } finally {
            setIsTyping(false);
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = null;
            }
        }
    };

    const currentChat = chats.find((chat) => (chat._id || chat.id) === activeChat);
    const currentMessages = currentChat?.messages || [];

    // Fetch chats from backend when user available
    useEffect(() => {
        let mounted = true;
        const load = async () => {
            if (!user) return;
            try {
                const res = await request('/api/chats');
                if (res.error) {
                    console.error('Fetch chats error', res.error);
                    return;
                }
                if (mounted) {
                    // normalize ids
                    const normalized = (res.data || []).map((c) => ({ ...c, id: c._id || c.id }));
                    setChats(normalized);
                    // remove demo "New Chat" entries right after load
                    removeAllNewChats(normalized);
                    if (!activeChat && normalized.length) setActiveChat(normalized[0].id);
                }
            } catch (e) {
                console.error(e);
            }
        };
        load();
        return () => { mounted = false; };
    }, [user, request]);

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            {/* Mobile Menu Button */}
            <Button
                variant="ghost"
                size="icon"
                className="fixed top-3 left-3 z-50 lg:hidden text-foreground"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
                <Menu className="h-6 w-6" />
            </Button>

            {/* Sidebar - Desktop */}
            <div className="hidden lg:flex">
                <ChatSidebar
                    chats={chats}
                    activeChat={activeChat}
                    onNewChat={startNewChat}
                    onSelectChat={selectChat}
                    onDeleteChat={deleteChat}
                    onDeleteAllChats={deleteAllChats}
                    onRenameChat={renameChat}
                    isDarkMode={isDarkMode}
                    onToggleTheme={toggleTheme}
                    isCollapsed={isSidebarCollapsed}
                    onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                />
            </div>

            {/* Sidebar - Mobile */}
            <div
                className={cn(
                    "fixed inset-0 z-40 lg:hidden transition-all duration-300",
                    isMobileMenuOpen ? "visible" : "invisible"
                )}
            >
                {/* Backdrop */}
                <div
                    className={cn(
                        "absolute inset-0 bg-black/50 transition-opacity duration-300",
                        isMobileMenuOpen ? "opacity-100" : "opacity-0"
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                />
                {/* Sidebar */}
                <div
                    className={cn(
                        "absolute left-0 top-0 h-full transition-transform duration-300",
                        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                >
                    <ChatSidebar
                        chats={chats}
                        activeChat={activeChat}
                        onNewChat={startNewChat}
                        onSelectChat={selectChat}
                        onDeleteChat={deleteChat}
                        onDeleteAllChats={deleteAllChats}
                        onRenameChat={renameChat}
                        isDarkMode={isDarkMode}
                        onToggleTheme={toggleTheme}
                        isCollapsed={false}
                        onToggleCollapse={() => setIsMobileMenuOpen(false)}
                    />
                </div>
            </div>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col min-w-0">
                <Suspense fallback={<div className="p-6"><Skeleton className="h-40 w-full rounded-md" /></div>}>
                    <ChatWindow messages={currentMessages} isTyping={isTyping} onEditMessage={editMessage} />
                </Suspense>
                <Suspense fallback={<div className="p-4"><Skeleton className="h-12 w-full rounded-md" /></div>}>
                    <ChatInput onSend={sendMessage} onStop={stopTyping} disabled={isTyping} isTyping={isTyping} />
                </Suspense>
            </main>
        </div>
    );
};

export default Index;
