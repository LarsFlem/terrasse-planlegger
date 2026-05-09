import Layout from './components/Layout.jsx'
import { useEffect } from 'react'
import { useProjectStore } from './store/projectStore.js'

export default function App() {
  const loadFromStorage = useProjectStore((s) => s.loadFromStorage)

  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])

  return <Layout />
}
