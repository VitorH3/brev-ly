import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useForm } from "react-hook-form";
import { createLink } from "../lib/api";
import { shortUrlPrefix } from "../lib/env";
import { createLinkFormSchema, type CreateLinkForm } from "../lib/schemas";
import { Button } from "./Button";
import { Input } from "./Input";

export function LinkForm() {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateLinkForm>({
    resolver: zodResolver(createLinkFormSchema),
    defaultValues: {
      originalUrl: "",
      shortCode: "",
    },
  });

  const mutation = useMutation({
    mutationFn: createLink,
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["links"] });
    },
    onError: (error) => {
      if (!axios.isAxiosError(error)) return;

      const status = error.response?.status;
      const message = error.response?.data?.message as string | undefined;

      if (status === 409) {
        setError("shortCode", { message: "Encurtamento já existe" });
        return;
      }

      if (status === 400) {
        const issues = error.response?.data?.issues as
          | Record<string, string[]>
          | undefined;

        if (issues?.shortCode?.[0]) {
          setError("shortCode", { message: issues.shortCode[0] });
        }
        if (issues?.originalUrl?.[0]) {
          setError("originalUrl", { message: issues.originalUrl[0] });
        }
        return;
      }

      setError("root", {
        message: message ?? "Não foi possível salvar o link",
      });
    },
  });

  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-6">
      <h2 className="mb-4 text-lg font-bold text-text">Novo link</h2>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
      >
        <div className="flex flex-col gap-4 lg:flex-row">
          <Input
            label="Link original"
            placeholder="https://..."
            error={errors.originalUrl?.message}
            {...register("originalUrl")}
          />
          <Input
            label="Link encurtado"
            prefix={shortUrlPrefix()}
            placeholder="meu-link"
            error={errors.shortCode?.message}
            {...register("shortCode")}
          />
        </div>

        {errors.root?.message && (
          <p className="text-sm text-danger">{errors.root.message}</p>
        )}

        <Button
          type="submit"
          className="w-full sm:w-auto sm:self-end"
          loading={mutation.isPending}
          disabled={mutation.isPending}
        >
          Salvar link
        </Button>
      </form>
    </section>
  );
}
