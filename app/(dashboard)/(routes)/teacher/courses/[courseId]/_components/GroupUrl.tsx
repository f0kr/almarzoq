"use client";

import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GroupUrl } from "@prisma/client";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/I18nProvider"
import { i18nMessage } from "@/lib/i18n/config"

interface Props {
  initialData: GroupUrl[];
  courseId: string;
}

const formSchema = z.object({
  name: z.string().min(1, i18nMessage("auth.nameRequired")),
  url: z
    .string()
    .url(i18nMessage("teacher.invalidUrl"))
    .regex(
      /^(https?:\/\/)?((t\.me\/(\+?[A-Za-z0-9_-]+))|(chat\.whatsapp\.com\/[A-Za-z0-9]+))(\?[^#]*)?(#.*)?$/,
      i18nMessage("teacher.groupLinkInvalid"),
    ),
});

export default function GroupUrlsForm({ initialData, courseId }: Props) {
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();
  const { t } = useI18n()

  const toggleCreating = () => setIsCreating((p) => !p);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      url: "",
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.post(`/api/courses/${courseId}/groupURL`, values);
      toast.success(t.teacher.groupAdded);
      form.reset();
      toggleCreating();
      router.refresh();
    } catch (err) {
      toast.error(t.common.somethingWentWrong);
    }
  };

  const onDelete = async (id: string) => {
    try {
      await axios.delete(`/api/courses/${courseId}/groupURL/${id}`);
      toast.success(t.teacher.groupRemoved);
      router.refresh();
    } catch (err) {
      toast.error(t.teacher.couldNotDelete);
    }
  };

  return (
    <div className="mt-6 border border-beige bg-card rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{t.teacher.groupUrls}</h3>

        <Button variant="ghost" onClick={toggleCreating}>
          {isCreating ? (
            "Cancel"
          ) : (
            <>
              <PlusCircle className="h-4 w-4 me-2" /> Add Group
            </>
          )}
        </Button>
      </div>

      {isCreating && (
        <Form {...form}>
          <form
            noValidate
            className="space-y-4 mt-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.teacher.groupName}</FormLabel>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      {...field}
                      placeholder={t.teacher.groupNamePlaceholder}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="url"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.teacher.groupLink}</FormLabel>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder="https://t.me/+inviteCode"
                      type="url"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={!isValid || isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="animate-spin h-4 w-4" />
              ) : (
                "Create"
              )}
            </Button>
          </form>
        </Form>
      )}

      {!isCreating && (
        <div
          className={cn(
            "mt-4 space-y-3",
            !initialData.length && "text-muted-foreground italic",
          )}
        >
          {!initialData.length && t.teacher.noGroupsAdded}

          {initialData.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between bg-white border rounded-md p-3"
            >
              <div className="min-w-0 flex-1 me-2">
                <p className="font-medium truncate">{g.name}</p>
                <p className="text-xs text-muted-foreground truncate">{g.url}</p>
              </div>

              <Button
                onClick={() => onDelete(g.id)}
                variant="ghost"
                size="icon"
                className="shrink-0"
              >
                <Trash className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
