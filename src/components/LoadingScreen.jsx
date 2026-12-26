function LoadingScreen({ message = "Loading board..." }) {
  return (
    <main
      className="flex min-h-screen flex-col items-center 
    justify-center gap-5 bg-[#F8FAFC] px-4"
    >
      {/* LOADING SPINNER */}
      <div
        aria-hidden="true"
        className="size-8 rounded-full border-4 
        border-[#E3E8EF] border-t-[#3662E3] 
        motion-safe:animate-spin"
      />

      {/* LOADING MESSAGE */}
      <p role="status" className="text-base font-medium text-[#566478]">
        {message}
      </p>
    </main>
  );
}

export default LoadingScreen;
