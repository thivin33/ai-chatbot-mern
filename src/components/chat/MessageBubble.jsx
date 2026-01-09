import { useState } from "react";
import { cn } from "@/lib/utils";
import { Bot, User, Pencil, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const MessageBubble = ({ id, content, isUser, isTyping = false, onEdit }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState(content);

    const handleSaveEdit = () => {
        if (editedContent.trim() && editedContent !== content) {
            onEdit(id, editedContent.trim());
        }
        setIsEditing(false);
    };

    const handleCancelEdit = () => {
        setEditedContent(content);
        setIsEditing(false);
    };

    return (
        <div
            className={cn(
                "flex gap-3 message-enter group",
                isUser ? "flex-row-reverse" : "flex-row"
            )}
        >
            {/* Avatar */}
            <div
                className={cn(
                    "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                    isUser
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                )}
            >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            {/* Message Content */}
            <div className="flex flex-col gap-2 max-w-[75%]">
                <div
                    className={cn(
                        "rounded-2xl px-4 py-3",
                        isUser
                            ? "bg-[hsl(var(--message-user))] text-[hsl(var(--message-user-foreground))] rounded-tr-md"
                            : "bg-[hsl(var(--message-bot))] text-[hsl(var(--message-bot-foreground))] rounded-tl-md"
                    )}
                >
                    {isTyping ? (
                        <div className="flex items-center gap-1 py-1">
                            <span className="typing-dot w-2 h-2 rounded-full bg-current" />
                            <span className="typing-dot w-2 h-2 rounded-full bg-current" />
                            <span className="typing-dot w-2 h-2 rounded-full bg-current" />
                        </div>
                    ) : isEditing ? (
                        <Textarea
                            value={editedContent}
                            onChange={(e) => setEditedContent(e.target.value)}
                            className="min-h-[60px] text-sm"
                            autoFocus
                        />
                    ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
                    )}
                </div>

                {/* Edit Controls */}
                {isUser && !isTyping && (
                    <div className={cn(
                        "flex gap-2 items-center opacity-0 group-hover:opacity-100 transition-opacity",
                        isUser ? "justify-end" : "justify-start"
                    )}>
                        {isEditing ? (
                            <>
                                <Button
                                    onClick={handleSaveEdit}
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs gap-1"
                                >
                                    <Check className="h-3 w-3" />
                                    Save
                                </Button>
                                <Button
                                    onClick={handleCancelEdit}
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs gap-1"
                                >
                                    <X className="h-3 w-3" />
                                    Cancel
                                </Button>
                            </>
                        ) : (
                            <Button
                                onClick={() => setIsEditing(true)}
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs gap-1"
                            >
                                <Pencil className="h-3 w-3" />
                                Edit
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessageBubble;
