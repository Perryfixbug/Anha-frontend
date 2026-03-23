import { Address } from "@/types"

const ADDRESS_ENTRIES: (keyof Address)[] = [
  "specific",
  "street",
  "ward",
  "city",
]

export function addressToString(address?: Address): string {
  if (!address) return ""

  return ADDRESS_ENTRIES
    .map((key) => address[key])
    .filter((value): value is string => Boolean(value))
    .join(", ")
}
