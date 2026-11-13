import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState, type JSX } from "react";
import LoginDialog from "./LoginDialog";

export default function PrivateRoute({children} : {children : JSX.Element}) {
    const { user, loading } = useAuth();
    const [showDialog, setShowDialog] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            setShowDialog(true);
        }
    }, [user, loading]);

    if (loading) return null;
    if (user) return children;

    return (
        <LoginDialog open={showDialog} onOpenChange={setShowDialog} />
    );
}