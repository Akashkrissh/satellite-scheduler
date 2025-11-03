terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~>3.0"
    }
  }
  required_version = ">= 1.0"
}

provider "azurerm" {
  features = {}
}

# Resource Group
resource "azurerm_resource_group" "rg" {
  name     = var.rg_name
  location = var.location
}

# Random suffix to avoid name conflicts
resource "random_string" "suffix" {
  length  = 6
  upper   = false
  special = false
}

# Storage account
resource "azurerm_storage_account" "static" {
  name                     = lower(format("%s%s", var.storage_prefix, random_string.suffix.result))
  resource_group_name      = azurerm_resource_group.rg.name
  location                 = var.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  allow_blob_public_access = true
}

# Enable static website
resource "azurerm_storage_account_static_website" "site" {
  storage_account_id = azurerm_storage_account.static.id
  index_document     = "satellite-scheduler.html"
  error_404_document = "satellite-scheduler.html"
}

# Outputs (so Jenkins can use them)
output "storage_account_name" {
  value = azurerm_storage_account.static.name
}

output "resource_group_name" {
  value = azurerm_resource_group.rg.name
}
