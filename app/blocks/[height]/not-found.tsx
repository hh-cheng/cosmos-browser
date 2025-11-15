import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4 text-center">
          <h1 className="text-4xl font-bold">Block Not Found</h1>
          <p className="text-muted-foreground text-lg">
            The block you're looking for doesn't exist or couldn't be fetched.
          </p>
          <Link href="/">
            <Button variant="outline" className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
