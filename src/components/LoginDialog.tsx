import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "./ui/dialog";

export default function LoginDialog({
    open,
    onOpenChange,
} : {
    open: boolean,
    onOpenChange: (open: boolean) => void,
}) {
    const navigate = useNavigate();
    const location = useLocation();
    // Send the user back to this page after they log in.
    const redirect = encodeURIComponent(location.pathname + location.search);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader className="text-2xl font-semibold">Login Required</DialogHeader>
          <p className="mb-4 text-gray-500">You must log in to access this page.</p>
          <DialogFooter>
            <Button
              className="cursor-pointer"
              onClick={() => navigate(`/login?redirect=${redirect}`)}
            >
              Go to Login
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
}