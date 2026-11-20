import { ReviewApp } from "@/components/review/review-app";
import { listFiles, listRules } from "@/lib/applications";

/** The files and the rulebook are read on the server; the BRANE key never reaches the browser. */
export default function Page() {
  return <ReviewApp files={listFiles()} rules={listRules()} />;
}
