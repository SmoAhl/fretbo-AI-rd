import FretboardWorkbench from "./fretboard-workbench";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ review?: string | string[] }>;
}) {
  const { review } = await searchParams;
  return <FretboardWorkbench review={review} />;
}
