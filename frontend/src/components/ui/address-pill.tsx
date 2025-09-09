import { Copy, ExternalLink } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface AddressPillProps {
  address: string;
  label?: string;
  explorerUrl?: string;
  className?: string;
}

export const AddressPill = ({ 
  address, 
  label = "Contract", 
  explorerUrl,
  className = "" 
}: AddressPillProps) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Address Copied",
      description: `${label} address copied to clipboard`,
    });
  };

  const openExplorer = () => {
    if (explorerUrl) {
      window.open(`${explorerUrl}/address/${address}`, '_blank');
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 bg-muted/50 border border-border rounded-full px-4 py-2 ${className}`}>
      <span className="text-xs text-muted-foreground font-medium">{label}:</span>
      <code className="text-sm font-mono text-foreground">
        {address.slice(0, 6)}...{address.slice(-4)}
      </code>
      <button
        onClick={copyToClipboard}
        className="p-1 hover:bg-muted rounded transition-colors"
        title="Copy address"
      >
        <Copy className="w-3 h-3" />
      </button>
      {explorerUrl && (
        <button
          onClick={openExplorer}
          className="p-1 hover:bg-muted rounded transition-colors"
          title="View on explorer"
        >
          <ExternalLink className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};