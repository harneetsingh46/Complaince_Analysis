import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import apiClient from "../../ApiClient/interceptor.js";
import { PageLoader } from "../../components/ui";

const SignOut = () => {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await apiClient.post("/auth/sign-out");
      } catch (err) {
        console.error(err.message);
      } finally {
        if (active) {
          setUser(null);
          navigate("/", { replace: true });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate, setUser]);

  return <PageLoader label="Signing out..." />;
};

export default SignOut;
