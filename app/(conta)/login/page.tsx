import Access from "@/features/auth/components/access";

export const metadata = { title: "Entrar | .bake" };
export default function Login() {
  return <Access register={false} />;
}