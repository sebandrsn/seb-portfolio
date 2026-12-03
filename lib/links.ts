/** New-tab props for web links; mailto: and other schemes open in place. */
export function externalLinkProps(url: string) {
  return url.startsWith("http")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}
