import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { login, signup } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();

    const validateEmail = (value) => {
        const v = value.trim();
        // Simple email regex
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // basic client-side sanitization/trimming
        const emailVal = email.trim();
        const passwordVal = password;
        const nameVal = name.trim();

        if (!validateEmail(emailVal)) {
            toast({ title: "Invalid email", description: "Please enter a valid email address", variant: "destructive" });
            return;
        }

        if (passwordVal.length < 6) {
            toast({ title: "Weak password", description: "Password must be at least 6 characters", variant: "destructive" });
            return;
        }

        if (!isLogin && !nameVal) {
            toast({ title: "Name required", description: "Please enter your name", variant: "destructive" });
            return;
        }

        setIsSubmitting(true);
        try {
            if (isLogin) {
                const { error } = await login(emailVal, passwordVal);
                if (error) {
                    toast({ title: "Login failed", description: error, variant: "destructive" });
                } else {
                    navigate("/");
                }
            } else {
                const { error } = await signup(emailVal, passwordVal, nameVal);
                if (error) {
                    toast({ title: "Signup failed", description: error, variant: "destructive" });
                } else {
                    toast({ title: "Account created!", description: "Welcome to AI Chat" });
                    navigate("/chat");
                }
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Sparkles className="h-7 w-7 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">{isLogin ? "Welcome back" : "Create account"}</CardTitle>
                    <CardDescription>
                        {isLogin ? "Sign in to continue to AI Chat" : "Sign up to start chatting"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="Your name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required={!isLogin}
                                />
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </Button>
                            </div>
                        </div>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
                        </Button>
                    </form>
                    <div className="mt-6 text-center text-sm">
                        <span className="text-muted-foreground">
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                        </span>{" "}
                        <button
                            type="button"
                            className="text-primary hover:underline font-medium"
                            onClick={() => setIsLogin(!isLogin)}
                        >
                            {isLogin ? "Sign up" : "Sign in"}
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Auth;
