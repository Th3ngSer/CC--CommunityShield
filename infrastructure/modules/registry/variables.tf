variable "name" { type = string }
variable "repository_names" {
  type    = set(string)
  default = ["web", "api"]
}
variable "image_retention_count" {
  type    = number
  default = 10
}
variable "tags" {
  type    = map(string)
  default = {}
}
