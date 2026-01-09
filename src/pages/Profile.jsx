import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, User, Mail, LogOut } from "lucide-react";
import { useEffect } from "react";

const Profile = () => {
    const navigate = useNavigate();
    const { user, isLoading, logout } = useAuth();

    // Redirect if not logged in
    useEffect(() => {
        if (!isLoading && !user) {
            navigate("/auth");
        }
    }, [user, isLoading, navigate]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <p className="text-muted-foreground">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-background">
            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    {/* Header */}
                    <div className="mb-8">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate("/chat")}
                            className="gap-2 mb-4"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Chat
                        </Button>
                        <h1 className="text-3xl font-bold text-foreground mb-2">Profile</h1>
                        <p className="text-muted-foreground">Manage your account information</p>
                    </div>

                    {/* Profile Card */}
                    <Card className="p-6 space-y-6">
                        {/* User Avatar */}
                        <div className="flex justify-center">
                            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="h-10 w-10 text-primary" />
                            </div>
                        </div>

                        {/* User Info */}
                        <div className="space-y-4">
                            {/* Name */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                                <div className="w-full px-4 py-2 rounded-lg bg-muted text-foreground border border-border">
                                    {user?.name || "Not provided"}
                                </div>
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Mail className="h-4 w-4" />
                                    Email Address
                                </label>
                                <div className="w-full px-4 py-2 rounded-lg bg-muted text-foreground border border-border break-all">
                                    {user?.email || "Not provided"}
                                </div>
                            </div>

                            {/* Account Status */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">Account Status</label>
                                <div className="w-full px-4 py-2 rounded-lg bg-green-500/10 text-green-700 border border-green-500/20">
                                    Active
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-2 pt-4">
                            <Button
                                variant="destructive"
                                className="w-full gap-2"
                                onClick={logout}
                            >
                                <LogOut className="h-4 w-4" />
                                Logout
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => navigate("/chat")}
                            >
                                Back to Chat
                            </Button>
                        </div>
                    </Card>

                    {/* Additional Info */}
                    <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border">
                        <p className="text-xs text-muted-foreground text-center">
                            Your data is secure and encrypted. We never share your information with third parties.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Profile;
