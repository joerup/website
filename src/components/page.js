export default function Page({ children, title, theme }) {
  return (
    <div className="w-[90vw] max-w-[900px] mx-auto">
      <h1 className={`text-4xl font-bold ${theme === 'dark' ? "text-white" : "text-gray-900"} mb-6 mt-4`}>{title}</h1>
      <article className={`mb-8 md:mb-20`}>{children}</article>
    </div>
  )
}
