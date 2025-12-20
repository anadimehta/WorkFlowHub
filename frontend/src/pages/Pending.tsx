export default function Pending() {
  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">
      <div className="bg-white shadow-xl p-6 sm:p-8 rounded-xl text-center max-w-md w-full">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4">
          Awaiting Approval
        </h1>

        <p className="text-gray-700 text-sm sm:text-base">
          Your OTP has been verified successfully, but your account
          still needs approval from the owner.
        </p>

        <p className="mt-3 text-gray-500 text-sm">
          Please wait — you’ll be able to access the system once
          approval is granted.
        </p>
      </div>
    </div>
  );
}
