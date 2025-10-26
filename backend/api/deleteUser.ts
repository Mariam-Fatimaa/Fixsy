// backend/api/delete-user.ts
import express from "express";
import cors from "cors";
import 'dotenv/config';
import { createClient } from "@supabase/supabase-js";

const app = express();

// Allow requests only from your frontend
const allowedOrigins = ["http://localhost:8080"];
app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST"],
  credentials: true
}));

app.use(express.json());

// Supabase admin client using Service Role Key
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

app.post("/delete-user", async (req, res) => {
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: "User ID is required" });

  try {
    // Delete user from Supabase Auth
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(user_id);
    if (authError) throw authError;

    // Delete user profile row
    const { error: profileError } = await supabaseAdmin.from("profiles").delete().eq("id", user_id);
    if (profileError) throw profileError;

    res.status(200).json({ success: true });
  } catch (err: any) {
    console.error("Delete user error:", err);
    res.status(500).json({ error: err.message || "Failed to delete user" });
  }
});

app.listen(4000, () => console.log("Server running on port 4000"));
