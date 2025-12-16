export default function Pending() {
  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">
      <div className="bg-white shadow-xl p-8 rounded-xl text-center max-w-md">
        <h1 className="text-3xl font-bold mb-4">Awaiting Approval</h1>
        <p className="text-gray-700">
          Your OTP is verified, but your account still needs to be approved by the owner.
        </p>
      </div>
    </div>
  );
}
