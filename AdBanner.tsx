import React, { useEffect, useRef } from 'react';

interface AdBannerProps {
  type: '728x90' | '468x60';
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ type, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = '';

    const iframe = document.createElement('iframe');
    const width = type === '728x90' ? 728 : 468;
    const height = type === '728x90' ? 90 : 60;
    const key = type === '728x90' ? '1fceaa94db8d36bd35ab94d8733c7aea' : '0125a3a94d28c7202c859a3e9e2affb4';

    iframe.width = `${width}`;
    iframe.height = `${height}`;
    iframe.style.border = 'none';
    iframe.style.overflow = 'hidden';
    iframe.scrolling = 'no';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; background: transparent; }
          </style>
        </head>
        <body>
          <script type="text/javascript">
            atOptions = {
              'key' : '${key}',
              'format' : 'iframe',
              'height' : ${height},
              'width' : ${width},
              'params' : {}
            };
          </script>
          <script type="text/javascript" src="https://www.highperformanceformat.com/${key}/invoke.js"></script>
        </body>
      </html>
    `;

    container.appendChild(iframe);
    try {
      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(htmlContent);
        iframeDoc.close();
      }
    } catch (e) {
      console.error('Ad iframe error:', e);
    }
  }, [type]);

  const heightStyle = type === '728x90' ? 'min-h-[90px]' : 'min-h-[60px]';

  return (
    <div className={`my-6 flex flex-col items-center justify-center overflow-hidden ${className}`}>
      <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold mb-1">
        ADVERTISEMENT
      </div>
      <div
        ref={containerRef}
        className={`w-full ${heightStyle} flex items-center justify-center rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-sm`}
      />
    </div>
  );
};
