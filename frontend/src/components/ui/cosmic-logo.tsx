import { useState } from "react";

interface CosmicLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showBackground?: boolean;
}

const sizeClasses = {
  sm: "w-8 h-8",
  md: "w-12 h-12", 
  lg: "w-24 h-24",
  xl: "w-32 h-32"
};

export const CosmicLogo = ({ size = "md", className = "", showBackground = true }: CosmicLogoProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
  };

  if (imageError) {
    // Fallback to text logo if image fails to load
    return (
      <div className={`${sizeClasses[size]} bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center font-bold text-white text-xs`}>
        COSMIC
      </div>
    );
  }

  return (
    <div className={`${sizeClasses[size]} ${showBackground ? 'bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center overflow-hidden shadow-lg' : ''} ${className}`}>
      {!imageLoaded && showBackground && (
        <div className="w-full h-full bg-gradient-to-r from-primary to-secondary animate-pulse" />
      )}
      <img 
        src="/coin_logo.png" 
        alt="COSMIC Logo" 
        className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={handleImageLoad}
        onError={handleImageError}
      />
    </div>
  );
};
