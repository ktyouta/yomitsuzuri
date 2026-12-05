import { z } from "zod";

export const UpdateUserThemeColorSchema = z.object({
  themeColor: z.string(),
});
