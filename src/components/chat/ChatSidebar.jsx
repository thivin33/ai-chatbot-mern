import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, MessageSquare, Trash2, Moon, Sun, PanelLeftClose, PanelLeft, Pencil, Check, X, LogOut, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const ChatSidebar = ({
    chats,
    activeChat,
    onNewChat,
    onSelectChat,
    onDeleteChat,
    onDeleteAllChats,
    onRenameChat,
    isDarkMode,
    onToggleTheme,
    isCollapsed,
    onToggleCollapse,
}) => {
    const navigate = useNavigate();
    const [hoveredChat, setHoveredChat] = useState(null);
    const [editingChat, setEditingChat] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [search, setSearch] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const editingRef = useRef(null);
    const { user, logout } = useAuth();

    const startEditing = (chatId, currentTitle) => {
        setEditingChat(chatId);
        setEditTitle(currentTitle);
    };

    const saveEdit = (chatId) => {
        if (editTitle.trim()) {
            onRenameChat(chatId, editTitle.trim());
        }
        setEditingChat(null);
        setEditTitle("");
    };

    const cancelEdit = () => {
        setEditingChat(null);
        setEditTitle("");
    };

    const handleDeleteAllChats = () => {
        setShowDeleteConfirm(true);
    };

    const confirmDeleteAllChats = async () => {
        setIsDeleting(true);
        try {
            const success = await onDeleteAllChats();
            if (success) {
                setShowDeleteConfirm(false);
            }
        } finally {
            setIsDeleting(false);
        }
    };

    // When editing a chat title, save the edit if the user clicks outside the input
    useEffect(() => {
        if (!editingChat) return;
        const handler = (e) => {
            if (!editingRef.current) return;
            if (!editingRef.current.contains(e.target)) {
                saveEdit(editingChat);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [editingChat, editTitle]);

    return (
        <aside
            className={cn(
                "flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out",
                isCollapsed ? "w-16" : "w-72"
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-sidebar-border">
                {!isCollapsed && (
                    <h1 className="text-lg font-semibold text-sidebar-foreground">Chats</h1>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggleCollapse}
                    className="text-sidebar-foreground hover:bg-sidebar-accent ml-auto"
                >
                    {isCollapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
                </Button>
            </div>

            {/* New Chat Button */}
            <div className="p-3">
                <Button
                    onClick={onNewChat}
                    className={cn(
                        "w-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200",
                        isCollapsed ? "px-0" : "justify-start gap-2"
                    )}
                >
                    <Plus className="h-5 w-5" />
                    {!isCollapsed && <span>New Chat</span>}
                </Button>
            </div>

            {/* Search Chats */}
            {!isCollapsed && (
                <div className="px-3 pb-2">
                    <div className="relative">
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search chats"
                            className="h-8 pl-9 text-sm"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    </div>
                </div>
            )}

            {/* Chat History */}
            <ScrollArea className="flex-1 px-2">
                <div className="space-y-1 py-2">
                    {chats
                        .filter((chat) => (chat.title || "").toLowerCase().includes((search || "").toLowerCase().trim()))
                        .map((chat) => (
                        <div
                            key={chat.id}
                            className={cn(
                                "group relative flex items-center rounded-lg cursor-pointer sidebar-item-hover",
                                activeChat === chat.id && "bg-sidebar-accent text-sidebar-accent-foreground",
                                isCollapsed ? "justify-center p-3" : "p-3 pr-20"
                            )}
                            onClick={() => editingChat !== chat.id && onSelectChat(chat.id)}
                            onMouseEnter={() => setHoveredChat(chat.id)}
                            onMouseLeave={() => setHoveredChat(null)}
                        >
                            <MessageSquare className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                            {!isCollapsed && (
                                editingChat === chat.id ? (
                                    <div ref={editingRef} className="ml-3 flex-1 flex items-center gap-1">
                                        <Input
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            className="h-7 text-sm"
                                            autoFocus
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") saveEdit(chat.id);
                                                if (e.key === "Escape") cancelEdit();
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 text-green-500 hover:text-green-600"
                                            onClick={(e) => { e.stopPropagation(); saveEdit(chat.id); }}
                                        >
                                            <Check className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                            onClick={(e) => { e.stopPropagation(); cancelEdit(); }}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <span className="ml-3 truncate text-sm text-sidebar-foreground">
                                        {chat.title}
                                    </span>
                                )
                            )}
                            {!isCollapsed && hoveredChat === chat.id && editingChat !== chat.id && (
                                <div className="absolute right-1 flex items-center gap-0.5">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary hover:bg-primary/10"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            startEditing(chat.id, chat.title);
                                        }}
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteChat(chat.id);
                                        }}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </ScrollArea>

            {/* User & Theme */}
            <div className="p-3 border-t border-sidebar-border space-y-2">
                {chats.length > 0 && !isCollapsed && (
                    <>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDeleteAllChats}
                            className="w-full text-muted-foreground hover:text-destructive justify-start gap-2 text-xs"
                        >
                            <Trash2 className="h-4 w-4" />
                            <span>Delete All Chats</span>
                        </Button>
                        {showDeleteConfirm && (
                            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-2 space-y-2">
                                <p className="text-xs text-destructive font-medium">Delete all chats?</p>
                                <div className="flex gap-1">
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={confirmDeleteAllChats}
                                        disabled={isDeleting}
                                        className="flex-1 h-7 text-xs"
                                    >
                                        {isDeleting ? "Deleting..." : "Delete"}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setShowDeleteConfirm(false)}
                                        disabled={isDeleting}
                                        className="flex-1 h-7 text-xs"
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
                {chats.length > 0 && isCollapsed && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleDeleteAllChats}
                        className="w-full text-muted-foreground hover:text-destructive"
                        title="Delete All Chats"
                    >
                        <Trash2 className="h-5 w-5" />
                    </Button>
                )}
                {user && !isCollapsed && (
                    <div className="flex items-center justify-between px-2 py-1 gap-2">
                        <button
                            onClick={() => navigate("/profile")}
                            className="flex-1 text-sm text-sidebar-foreground truncate hover:text-primary transition-colors text-left cursor-pointer font-medium"
                            title="View Profile"
                        >
                            {user.name}
                        </button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={logout}
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                    </div>
                )}
                {user && isCollapsed && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="w-full text-muted-foreground hover:text-destructive"
                        onClick={logout}
                    >
                        <LogOut className="h-5 w-5" />
                    </Button>
                )}
                <Button
                    variant="ghost"
                    onClick={onToggleTheme}
                    className={cn(
                        "w-full text-sidebar-foreground hover:bg-sidebar-accent",
                        isCollapsed ? "px-0" : "justify-start gap-2"
                    )}
                >
                    {isDarkMode ? (
                        <>
                            <Sun className="h-5 w-5" />
                            {!isCollapsed && <span>Light Mode</span>}
                        </>
                    ) : (
                        <>
                            <Moon className="h-5 w-5" />
                            {!isCollapsed && <span>Dark Mode</span>}
                        </>
                    )}
                </Button>
            </div>
        </aside>
    );
};

export default ChatSidebar;
