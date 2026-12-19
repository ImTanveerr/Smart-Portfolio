"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { projectSchema, type ProjectFormValues } from "@/lib/validations";
import { slugify } from "@/lib/slugify";
import { createProject, updateProject } from "@/lib/actions/projects";
import { MarkdownEditor } from "@/components/admin/fields/markdown-editor";
import { ImageUploadField } from "@/components/admin/fields/image-upload-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CASE_STUDY_OUTLINE = `## The problem

Who had it, and why it mattered.

## My role

What you personally designed and built.

![What this screen shows](/projects/your-screenshot.png)

## How it works

\`\`\`flow
Visitor: What they do first
API: What happens next
Database: And so on, one step per line
\`\`\`

## The hardest part

What went wrong, the options you weighed, and why you chose this one.

## Result

Numbers where you have them: users, load time, time saved, tests.

## What I'd do differently

`;

export function ProjectForm({
  projectId,
  defaultValues,
}: {
  projectId?: string;
  defaultValues?: Partial<ProjectFormValues>;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(defaultValues?.slug));

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      slug: "",
      summary: "",
      impact: "",
      description: "",
      coverImage: "",
      repoUrl: "",
      liveUrl: "",
      featured: false,
      order: 0,
      techStack: "",
      ...defaultValues,
    },
  });

  const description = watch("description");
  const coverImage = watch("coverImage");

  async function onSubmit(values: ProjectFormValues) {
    setServerError(null);
    const result = projectId ? await updateProject(projectId, values) : await createProject(values);

    if ("error" in result) {
      setServerError(result.error);
      return;
    }

    router.push("/admin/projects");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && <p className="text-sm text-destructive">{serverError}</p>}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Basics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...register("title", {
                onChange: (event) => {
                  if (!slugTouched) {
                    setValue("slug", slugify(event.target.value));
                  }
                },
              })}
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              className="font-mono"
              {...register("slug", {
                onChange: () => setSlugTouched(true),
              })}
            />
            {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="summary">Summary</Label>
            <Textarea id="summary" rows={2} {...register("summary")} />
            {errors.summary && <p className="text-sm text-destructive">{errors.summary.message}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="impact">Why it matters (one line)</Label>
            <Input id="impact" {...register("impact")} />
            <p className="text-sm text-muted-foreground">
              Shown on the project card. Write it for someone who doesn&apos;t code.
            </p>
            {errors.impact && <p className="text-sm text-destructive">{errors.impact.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Description</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {!description && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setValue("description", CASE_STUDY_OUTLINE)}
            >
              Insert case-study outline
            </Button>
          )}
          <MarkdownEditor
            value={description}
            onChange={(value) => setValue("description", value, { shouldValidate: true })}
          />
          <p className="text-sm text-muted-foreground">
            Add a video the same way as an image: ![Caption](YouTube link or .mp4 address)
          </p>
          {errors.description && (
            <p className="mt-1 text-sm text-destructive">{errors.description.message}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Media &amp; links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="coverImage">Cover image</Label>
            <ImageUploadField
              value={coverImage ?? ""}
              onChange={(value) => setValue("coverImage", value, { shouldValidate: true })}
              folder="projects"
            />
            {errors.coverImage && (
              <p className="text-sm text-destructive">{errors.coverImage.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="repoUrl">Repo URL</Label>
              <Input id="repoUrl" {...register("repoUrl")} />
              {errors.repoUrl && (
                <p className="text-sm text-destructive">{errors.repoUrl.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="liveUrl">Live URL</Label>
              <Input id="liveUrl" {...register("liveUrl")} />
              {errors.liveUrl && (
                <p className="text-sm text-destructive">{errors.liveUrl.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tech &amp; visibility</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="techStack">Tech stack (comma-separated)</Label>
            <Input
              id="techStack"
              placeholder="Next.js, TypeScript, Prisma"
              {...register("techStack")}
            />
          </div>

          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name="featured"
              render={({ field }) => (
                <Switch id="featured" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label htmlFor="featured">Featured on home page</Label>
          </div>

          <div className="space-y-1">
            <Label htmlFor="order">Display order</Label>
            <Input
              id="order"
              type="number"
              min={0}
              max={999}
              className="w-28"
              {...register("order", { valueAsNumber: true })}
            />
            <p className="text-sm text-muted-foreground">
              Lowest first. Put your strongest work at 0.
            </p>
            {errors.order && <p className="text-sm text-destructive">{errors.order.message}</p>}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : projectId ? "Save changes" : "Create project"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          nativeButton={false}
          render={<Link href="/admin/projects" />}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
