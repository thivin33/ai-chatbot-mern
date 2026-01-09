import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import MessageBubble from "./MessageBubble";
import { Sparkles } from "lucide-react";

const ChatWindow = ({ messages, isTyping, onEditMessage }) => {
    const scrollRef = useRef(null);
    const bottomRef = useRef(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    if (messages.length === 0 && !isTyping) {
        return (
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="text-center max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                        <Sparkles className="h-8 w-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-semibold text-foreground mb-3">
                        Welcome to AI Chat
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                        Start a conversation by typing a message below. I'm here to help you with
                        questions, creative tasks, analysis, and more.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <ScrollArea className="flex-1" ref={scrollRef}>
            <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
                {messages.map((message) => (
                    <MessageBubble
                        key={message.id}
                        id={message.id}
                        content={message.content}
                        isUser={message.isUser}
                        onEdit={onEditMessage}
                    />
                ))}
                {isTyping && (
                    <MessageBubble content="" isUser={false} isTyping={true} />
                )}
                <div ref={bottomRef} />
            </div>
        </ScrollArea>
    );
};

export default ChatWindow;
