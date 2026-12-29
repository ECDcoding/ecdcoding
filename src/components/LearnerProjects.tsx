import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

/** Learner project photos share the picture posts table and bucket, under their own category. */
export const STEM_PROJECT_CATEGORY = "stem-project";
const BUCKET = "research-videos";
export const MAX_PROJECT_PHOTO_BYTES = 10 * 1024 * 1024;

/** Returns why a chosen file cannot be published, or null when it can. */
export const projectPhotoProblem = (file: { type: string; size: number }): string | null => {
  if (!file.type.startsWith("image/")) return "Please choose a photo of your project.";
  if (file.size > MAX_PROJECT_PHOTO_BYTES) return "Please keep the photo under 10MB.";
  return null;
};

interface Project {
  id: string;
  user_id: string;
  title: string;
  image_path: string;
  url: string;
}

const LearnerProjects = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("research_videos")
      .select("id, user_id, title, image_path")
      .eq("category", STEM_PROJECT_CATEGORY)
      .not("image_path", "is", null)
      .order("created_at", { ascending: false })
      .limit(60);
    if (error || !data?.length) {
      setProjects([]);
      return;
    }
    const { data: signed } = await supabase.storage
      .from(BUCKET)
      .createSignedUrls(data.map((r) => r.image_path as string), 60 * 60 * 8);
    setProjects(
      data.flatMap((r, i) => {
        const url = signed?.[i]?.signedUrl;
        return url && r.image_path ? [{ ...r, image_path: r.image_path, url }] : [];
      }),
    );
  }, []);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  const publish = async () => {
    if (!user) {
      toast({ title: "Please sign in", description: "Sign in to publish your project.", variant: "destructive" });
      return;
    }
    if (!title.trim()) {
      toast({ title: "Name your project", description: "Give your project a short name.", variant: "destructive" });
      return;
    }
    if (!file) {
      toast({ title: "Add a photo", description: "Choose a photo of your project.", variant: "destructive" });
      return;
    }
    const problem = projectPhotoProblem(file);
    if (problem) {
      toast({ title: "Photo not accepted", description: problem, variant: "destructive" });
      return;
    }
    setSaving(true);
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${user.id}/${STEM_PROJECT_CATEGORY}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
    if (upErr) {
      setSaving(false);
      toast({ title: "Photo not uploaded", description: "Please try again.", variant: "destructive" });
      return;
    }
    const { error: insErr } = await supabase.from("research_videos").insert({
      user_id: user.id,
      category: STEM_PROJECT_CATEGORY,
      title: title.trim().slice(0, 80),
      image_path: path,
    });
    setSaving(false);
    if (insErr) {
      await supabase.storage.from(BUCKET).remove([path]);
      toast({ title: "Project not published", description: "Please try again.", variant: "destructive" });
      return;
    }
    toast({ title: "Project published", description: "Well done! Your project is now on this page." });
    setTitle("");
    setFile(null);
    setOpen(false);
    void load();
  };

  const remove = async (p: Project) => {
    const { error } = await supabase.from("research_videos").delete().eq("id", p.id);
    if (error) {
      toast({ title: "Could not remove", description: "Please try again.", variant: "destructive" });
      return;
    }
    await supabase.storage.from(BUCKET).remove([p.image_path]);
    toast({ title: "Project removed" });
    void load();
  };

  return (
    <div className="mt-10">
      <div className="flex flex-col items-center gap-3">
        <Button
          onClick={() => setOpen(true)}
          className="bg-yellow-400 hover:bg-yellow-300 text-[#252045] font-bold rounded-full px-6 py-6 text-base flex items-center gap-2"
        >
          <ImagePlus className="h-6 w-6" aria-hidden="true" />
          Publish Your New Project Here
        </Button>
      </div>

      {projects.length > 0 && (
        <>
          <h3 className="mt-10 text-xl font-bold text-yellow-400 text-center">Learners' own projects</h3>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {projects.map((p) => (
              <li key={p.id} className="overflow-hidden rounded-xl bg-[#252045]">
                <figure>
                  <img src={p.url} alt={p.title} loading="lazy" className="w-full aspect-[4/3] object-cover" />
                  <figcaption className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-2">
                    <span className="min-w-0 truncate text-sm font-semibold text-white">{p.title}</span>
                    {user?.id === p.user_id && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${p.title}`}
                        onClick={() => remove(p)}
                        className="shrink-0 text-white/80 hover:text-white hover:bg-white/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Publish Your New Project Here</DialogTitle>
            <DialogDescription>
              Take a photo of what you built and share it with other learners.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project name</Label>
              <Input
                id="project-name"
                value={title}
                maxLength={80}
                placeholder="e.g. My bottle-top car"
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-photo">Project photo</Label>
              <Input
                id="project-photo"
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <Button onClick={publish} disabled={saving} className="w-full">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {saving ? "Publishing…" : "Publish"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LearnerProjects;
