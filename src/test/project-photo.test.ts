import { describe, expect, it } from "vitest";
import { MAX_PROJECT_PHOTO_BYTES, projectPhotoProblem } from "@/components/LearnerProjects";

describe("learner project photo", () => {
  it("accepts a photo up to 10MB", () => {
    expect(projectPhotoProblem({ type: "image/jpeg", size: MAX_PROJECT_PHOTO_BYTES })).toBeNull();
  });
  it("rejects files that are not photos", () => {
    expect(projectPhotoProblem({ type: "video/mp4", size: 1000 })).not.toBeNull();
  });
  it("rejects photos over 10MB", () => {
    expect(projectPhotoProblem({ type: "image/png", size: MAX_PROJECT_PHOTO_BYTES + 1 })).not.toBeNull();
  });
});
