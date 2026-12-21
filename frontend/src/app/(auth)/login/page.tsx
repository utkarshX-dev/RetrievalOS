export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] text-[#f4f4f4]">
      <form className="w-[360px] border border-[#292929] bg-[#101010] p-6">
        <div className="mb-6 font-semibold">RetriveOs</div>
        <label className="mb-2 block text-[11px] text-[#a2a2a2]" htmlFor="email">Email</label>
        <input id="email" type="email" className="mb-4 h-10 w-full border border-[#292929] bg-[#0b0b0b] px-3 outline-none focus:border-[#777]" />
        <label className="mb-2 block text-[11px] text-[#a2a2a2]" htmlFor="password">Password</label>
        <input id="password" type="password" className="mb-5 h-10 w-full border border-[#292929] bg-[#0b0b0b] px-3 outline-none focus:border-[#777]" />
        <button type="submit" className="h-10 w-full rounded-[5px] bg-[#f4f4f4] text-[13px] font-medium text-[#080808]">Continue</button>
      </form>
    </main>
  );
}
