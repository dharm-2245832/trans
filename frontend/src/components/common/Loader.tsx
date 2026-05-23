import { Loader2 } from "lucide-react";

export const Loader = ({ message = "Processing..." }: { message?: string }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative">
        <div className="absolute inset-0 rounded-full blur-md bg-purple-500/30 animate-pulse" />
        <Loader2 className="w-10 h-10 text-primary animate-spin relative z-10" />
      </div>
      <p className="text-gray-400 font-medium animate-pulse">{message}</p>
    </div>
  );
};
