import {Skeleton} from '@/components/ui/skeleton'

const TABLE_ROWS = 8
const STAT_COLUMNS = 8

export default function TeamDetailsLoading() {
  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-8'
    >
      <Skeleton className='h-5 w-32' />

      {/* Team header card */}
      <header className='bg-card border-border flex flex-col items-start gap-4 rounded-xl border p-3 sm:flex-row sm:items-center sm:gap-8 sm:p-5'>
        <Skeleton className='h-20 w-20 shrink-0 rounded-full sm:h-25 sm:w-25' />
        <div className='flex w-full max-w-sm min-w-0 flex-col gap-1'>
          <Skeleton className='h-3.5 w-10' />
          <Skeleton className='mt-1 h-8 w-56 sm:h-9 sm:w-72' />
          <div className='mt-3 flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-4'>
            <Skeleton className='h-5 w-40' />
            <Skeleton className='h-5 w-28' />
          </div>
        </div>
      </header>

      <section className='bg-card border-border rounded-xl border p-3 sm:p-5'>
        <Skeleton className='h-6 w-36 sm:h-7' />
        <div className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5'>
          {Array.from({length: 5}).map((_, index) => (
            <Skeleton
              key={index}
              className='h-16 rounded-lg'
            />
          ))}
        </div>
      </section>

      {/* Schedule strip */}
      <section className='bg-card border-border min-w-0 rounded-xl border p-3 sm:p-5'>
        <div className='flex items-center justify-between gap-4'>
          <Skeleton className='h-6 w-28 sm:h-7' />
          <div className='flex items-center gap-1.5'>
            <Skeleton className='size-8 rounded-lg' />
            <Skeleton className='size-8 rounded-lg' />
          </div>
        </div>
        <div className='mt-4 flex gap-3 overflow-hidden'>
          {Array.from({length: 4}).map((_, index) => (
            <Skeleton
              key={index}
              className='h-28 w-64 shrink-0 rounded-xl sm:w-72'
            />
          ))}
        </div>
      </section>

      {/* Season stats card */}
      <section className='bg-card border-border min-w-0 rounded-xl border p-3 sm:p-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4'>
          <Skeleton className='h-6 w-48 sm:h-7' />
          <Skeleton className='h-9 w-full rounded-lg sm:w-44' />
        </div>

        <div className='mt-4 overflow-hidden'>
          <div className='border-border flex items-center gap-3 border-b px-3 py-2'>
            <Skeleton className='h-4 w-36 shrink-0' />
            {Array.from({length: STAT_COLUMNS}).map((_, index) => (
              <Skeleton
                key={index}
                className='h-4 w-8 shrink-0'
              />
            ))}
          </div>
          {Array.from({length: TABLE_ROWS}).map((_, index) => (
            <div
              key={index}
              className='border-border/70 flex items-center gap-3 border-b px-3 py-2.5'
            >
              <div className='flex w-36 shrink-0 items-center gap-2'>
                <Skeleton className='size-9 shrink-0 rounded-full' />
                <div className='flex min-w-0 flex-col gap-1'>
                  <Skeleton className='h-4 w-20' />
                  <Skeleton className='h-3 w-10' />
                </div>
              </div>
              {Array.from({length: STAT_COLUMNS}).map((_, statIndex) => (
                <Skeleton
                  key={statIndex}
                  className='h-4 w-8 shrink-0'
                />
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
