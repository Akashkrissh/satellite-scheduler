output "storage_account_name" {
  value = azurerm_storage_account.static.name
}

output "resource_group_name" {
  value = azurerm_resource_group.rg.name
}
