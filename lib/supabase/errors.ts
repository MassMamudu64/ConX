import { NextResponse } from "next/server";

type DatabaseError = {
  code?: string;
  message: string;
};

export function databaseErrorResponse(error: DatabaseError) {
  const schemaMissing =
    error.code === "PGRST205" ||
    (error.message.includes("schema cache") && error.message.includes("Could not find the table"));

  return NextResponse.json(
    {
      error: schemaMissing
        ? "Database schema is not installed. Run supabase/schema.sql in this Supabase project."
        : error.message
    },
    { status: schemaMissing ? 503 : 400 }
  );
}
