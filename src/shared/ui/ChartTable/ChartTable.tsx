import { COMMON_TEXTS } from '../../texts/common'
import styles from './ChartTable.module.css'

interface ChartTableProps {
  caption: string
  headers: string[]
  rows: string[][]
}

/** La alternativa en texto de un gráfico. La primera columna es el encabezado de cada fila. */
export function ChartTable({ caption, headers, rows }: ChartTableProps) {
  return (
    <details>
      <summary className={styles.summary}>{COMMON_TEXTS.viewAsTable}</summary>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>
          {rows.map(([title = '', ...values]) => (
            <tr key={title}>
              <th scope="row">{title}</th>
              {values.map((value, index) => <td key={headers[index + 1]} className="amount">{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
