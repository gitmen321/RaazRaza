const portraits = import.meta.glob<string>("./photos/*.{jpg,png,jpeg,webp}", {
  eager: true,
  query: "?url",
  import: "default",
});
function findPhoto(name: string) {
  return Object.entries(portraits).find(([key]) =>
    key.startsWith("./photos/" + name + "."),
  )?.[1];
}
export const black = findPhoto("black");
