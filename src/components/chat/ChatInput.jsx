import { useState, useRef, useEffect } from "react";
import { Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const ChatInput = ({ onSend, onStop, disabled = false, isTyping = false }) => {
    const [message, setMessage] = useState("");
    const textareaRef = useRef(null);

    const handleSend = () => {
        if (message.trim() && !disabled) {
            onSend(message.trim());
            setMessage("");
            if (textareaRef.current) {
                textareaRef.current.style.height = "auto";
            }
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
        }
    }, [message]);

    return (
        <div className="p-4 border-t border-border bg-background/80 backdrop-blur-sm">
            <div className="max-w-3xl mx-auto">
                <div className="relative flex items-end gap-2 bg-muted rounded-2xl p-2 input-glow transition-all duration-200">
                    <Textarea
                        ref={textareaRef}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your message..."
                        disabled={disabled || isTyping}
                        className="flex-1 min-h-[44px] max-h-[150px] resize-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground px-2 py-3 scrollbar-thin"
                        rows={1}
                    />
                    {isTyping ? (
                        <Button
                            onClick={onStop}
                            size="icon"
                            variant="destructive"
                            className="h-10 w-10 rounded-xl text-primary-foreground transition-all duration-200 flex-shrink-0"
                            title="Stop generating response"
                        >
                            <Square className="h-5 w-5" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSend}
                            disabled={!message.trim() || disabled}
                            size="icon"
                            className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex-shrink-0"
                        >
                            <Send className="h-5 w-5" />
                        </Button>
                    )}
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2">
                    {isTyping ? "AI is responding... Press Stop to cancel" : "Press Enter to send, Shift + Enter for new line"}
                </p>
            </div>
        </div>
    );
};

export default ChatInput;
