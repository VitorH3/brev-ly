import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getLinkByShortCode, incrementAccess } from "../lib/api";
import { Spinner } from "../components/Spinner";

export function RedirectPage() {
  const { shortCode = "" } = useParams();
  const navigate = useNavigate();

  const redirectMutation = useMutation({
    mutationFn: async (code: string) => {
      const link = await getLinkByShortCode(code);
      await incrementAccess(link.id);
      return link;
    },
    onSuccess: (link) => {
      window.location.replace(link.originalUrl);
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        navigate("/404", { replace: true });
        return;
      }
      navigate("/404", { replace: true });
    },
  });

  useEffect(() => {
    if (!shortCode) {
      navigate("/404", { replace: true });
      return;
    }

    redirectMutation.mutate(shortCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shortCode]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
      <Spinner className="h-10 w-10" />
      <p className="text-sm text-muted">Redirecionando...</p>
    </div>
  );
}
