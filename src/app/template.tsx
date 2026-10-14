// A template remounts on every navigation (a layout does not), which is what
// lets the fade replay per page without a client-side router listener.
export default function PageTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
