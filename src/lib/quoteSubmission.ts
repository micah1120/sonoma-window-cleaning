import { z } from 'zod'

export const quoteCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  phone: z
    .string()
    .trim()
    .refine((value) => value.replace(/\D/g, '').length >= 10, 'Enter a phone number'),
  email: z.email({ message: 'Enter a valid email' }),
  serviceArea: z.string().trim().min(2, 'Enter the city or service area'),
  comments: z.string().trim().max(2000, 'Keep comments under 2000 characters'),
})

export type QuoteCustomer = z.infer<typeof quoteCustomerSchema>

export type QuoteLinePayload = {
  label: string
  amount: string
  note?: string
}

export type QuoteSubmission = QuoteCustomer & {
  serviceId: string
  serviceLabel: string
  quoteTotal: number
  quoteTotalHigh?: number
  quoteDisplay: string
  lines: QuoteLinePayload[]
  estimateInput: unknown
  companyWebsite?: string
}

export function parseQuoteCustomer(input: QuoteCustomer) {
  return quoteCustomerSchema.safeParse(input)
}
