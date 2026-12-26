import { z } from 'zod'

const phoneMessage = 'Enter a 10-digit phone number'
const emailMessage = 'Enter a valid email, like name@company.com'

export const quoteCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  businessName: z.string().trim().max(120, 'Keep the business name under 120 characters'),
  phone: z
    .string()
    .trim()
    .refine((value) => {
      if (/[a-z]/i.test(value)) return false
      const digits = value.replace(/\D/g, '')
      return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'))
    }, phoneMessage),
  email: z.email({ message: emailMessage }).refine((value) => {
    const domain = value.split('@')[1] ?? ''
    return domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.')
  }, emailMessage),
  serviceArea: z.string().trim().min(2, 'Enter the city or service area'),
  address: z.string().trim().max(200, 'Keep the address under 200 characters'),
  comments: z.string().trim().max(2000, 'Keep comments under 2000 characters'),
})

export type QuoteCustomer = z.infer<typeof quoteCustomerSchema>

export type QuoteLinePayload = {
  label: string
  amount: string
  note?: string
}

export type QuotePhotoQuotePayload = {
  propertyKind: 'home' | 'storefront'
  windowCount: number
  paneCount: number
  stories: 1 | 2
  twoStoryWindows: boolean
  windowTypes?: { kind: string; windowCount: number; paneCount: number }[]
  frenchPaneNotice?: string | null
  obstructionNotice: string | null
  svg?: string
  includePhotos?: boolean
  photos?: { slot: string; dataUrl: string }[]
}

export type QuoteSubmission = QuoteCustomer & {
  serviceId: string
  serviceLabel: string
  quoteTotal: number
  quoteTotalHigh?: number
  quoteDisplay: string
  lines: QuoteLinePayload[]
  estimateInput: unknown
  photoQuote?: QuotePhotoQuotePayload
  companyWebsite?: string
}

export function parseQuoteCustomer(input: QuoteCustomer) {
  return quoteCustomerSchema.safeParse(input)
}

export function quoteFieldMessage(
  input: QuoteCustomer,
  field: 'name' | 'phone' | 'email' | 'serviceArea',
) {
  const parsed = quoteCustomerSchema.safeParse(input)
  if (parsed.success) return ''
  return parsed.error.issues.find((issue) => issue.path[0] === field)?.message ?? ''
}
