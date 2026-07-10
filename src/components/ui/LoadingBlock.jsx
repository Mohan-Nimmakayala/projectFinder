import { Loader2 } from 'lucide-react';

export default function LoadingBlock() {
  return (
    <div className="loading-block">
      <Loader2 className="spin" size={28} />
      <span>Loading</span>
    </div>
  );
}
