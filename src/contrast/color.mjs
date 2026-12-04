function linearRgb(l,c,h){
  const rad=h*Math.PI/180,a=c*Math.cos(rad),b=c*Math.sin(rad);
  const x=(l+0.3963377774*a+0.2158037573*b)**3;
  const y=(l-0.1055613458*a-0.0638541728*b)**3;
  const z=(l-0.0894841775*a-1.2914855480*b)**3;
  return [4.0767416621*x-3.3077115913*y+0.2309699292*z,-1.2684380046*x+2.6097574011*y-0.3413193965*z,-0.0041960863*x-0.7034186147*y+1.7076147010*z];
}

export function mapColor(color){
  if(!color || color.colorSpace!=="oklch" || !Array.isArray(color.components) || color.components.length!==3 || !color.components.every(Number.isFinite) || (color.alpha??1)!==1)throw Error("Expected opaque OKLCH color");
  const [l,c,h]=color.components;
  if(l<0||l>1||c<0||c>0.5)throw Error("Unsupported OKLCH components");
  const inGamut=rgb=>rgb.every(x=>x>=-1e-7&&x<=1+1e-7);
  let chroma=c;
  if(!inGamut(linearRgb(l,c,h))){
    let low=0,high=c;
    for(let i=0;i<24;i++){const mid=(low+high)/2;if(inGamut(linearRgb(l,mid,h)))low=mid;else high=mid;}
    chroma=low;
  }
  const rgb=linearRgb(l,chroma,h).map(x=>Math.max(0,Math.min(1,x))).map(x=>x<=0.0031308?12.92*x:1.055*x**(1/2.4)-0.055);
  return {color:{colorSpace:"oklch",components:[l,chroma,h],alpha:1},rgb};
}

export function relativeLuminance(rgb){
  if(!Array.isArray(rgb)||rgb.length!==3||!rgb.every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error("Expected normalized sRGB");
  const [r,g,b]=rgb.map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
  return 0.2126*r+0.7152*g+0.0722*b;
}

export function contrastRatio(fg,bg){
  const a=relativeLuminance(fg),b=relativeLuminance(bg);
  return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
}

export function repairForeground(foreground,backgrounds,passes){
  const original=mapColor(foreground).color;
  if(backgrounds.every(bg=>passes(original,bg)))return original;
  const [l,c,h]=original.components;
  // Bounded lightness search, testing both directions and preserving hue.
  for(let i=1;i<=100;i++){
    for(const direction of [-1,1]){
      const next=Math.max(0,Math.min(1,l+direction*i/100));
      const candidate=mapColor({colorSpace:"oklch",components:[next,c,h],alpha:1}).color;
      if(backgrounds.every(bg=>passes(candidate,bg)))return candidate;
    }
  }
  return null;
}
