import ReactMarkdown from 'react-markdown'

/**
 * Menampilkan konten Markdown (berita, artikel, deskripsi program).
 * HTML mentah tidak dirender sehingga aman dari skrip berbahaya.
 */
export default function Markdown({ children, className = '' }) {
  return (
    <div className={`prose-rp ${className}`}>
      <ReactMarkdown
        components={{
          a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
          img: ({ node: _node, ...props }) => <img {...props} loading="lazy" alt={props.alt || ''} />,
        }}
      >
        {children || ''}
      </ReactMarkdown>
    </div>
  )
}
