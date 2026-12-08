variable "name" { type = string }
variable "test_email" {
  type      = string
  default   = null
  nullable  = true
  sensitive = true
}
variable "tags" {
  type    = map(string)
  default = {}
}
