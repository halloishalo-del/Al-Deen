import { Use_App } from "@Web/Context/App";
import { Toast } from "@Web/Component/UI/Toast/Index";

function notifySignIn(action?: string) {
  Toast.show({
    title: "Sign in required",
    description: action
      ? `Please sign in to ${action}`
      : "Please sign in to use this feature",
    variant: "destructive",
  });
}

export function useAuthRedirect() {
  const { User } = Use_App();

  const requireAuth = (action?: string) => {
    if (!User) {
      notifySignIn(action);
      return false;
    }

    return true;
  };

  return {
    User,
    requireAuth,
    checkAuthWithToast: requireAuth,
  };
}