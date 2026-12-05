import { useMediaQuery } from '@astryxdesign/core/hooks'

// Phone and small-tablet fixes apply only here; wider layouts are left as they are.
export const useIsNarrow = () => useMediaQuery('(max-width: 768px)')
