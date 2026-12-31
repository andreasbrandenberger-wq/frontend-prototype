export function choosePhoto(camera) {
  return new Promise((resolve,reject)=>{
    if(typeof document==='undefined')return reject(new Error('unsupported'));
    const input=document.createElement('input');input.type='file';input.accept='image/*';if(camera)input.setAttribute('capture','environment');
    input.onchange=()=>resolve(input.files?.[0]||null);input.oncancel=()=>resolve(null);input.click();
  });
}
export async function barcodeFromFile(file){
  const url=URL.createObjectURL(file);try{
    const img=document.createElement('img');img.src=url;await img.decode();
    if(typeof globalThis.BarcodeDetector==='function'){
      try{const result=await new globalThis.BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','itf']}).detect(img);const code=result.find(x=>/^\d{8,14}$/.test(x.rawValue));if(code)return code.rawValue;}catch{}
    }
    const {BrowserMultiFormatReader}=await import('@zxing/browser');const reader=new BrowserMultiFormatReader();
    const result=await reader.decodeFromImageElement(img);const value=result.getText();return /^\d{8,14}$/.test(value)?value:null;
  } finally {URL.revokeObjectURL(url);}
}
export async function labelFromFile(file){
  // Tesseract runs inside this browser; all code/models self-hosted by PA, no remote inference.
  const {createWorker}=await import("tesseract.js");
  const base=new URL("/ocr/",window.location.origin).href;
  const worker=await createWorker(["deu","eng"],1,{workerPath:base+"worker.min.js",corePath:base+"tesseract-core-lstm.wasm.js",langPath:base,workerBlobURL:false,cacheMethod:"none"});
  try{const {data}=await worker.recognize(file);return data.text;}finally{await worker.terminate();}
}
