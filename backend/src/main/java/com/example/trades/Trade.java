package com.example.trades;

public class Trade {
    private Long id;
    private String symbol;
    private Integer quantity;
    private String action;

    public Trade(Long id, String symbol, Integer quantity, String action) {
        this.id = id;
        this.symbol = symbol;
        this.quantity = quantity;
        this.action = action;
    }

    // Getters
    public Long getId() {
        return id;
    }

    public String getSymbol() {
        return symbol;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public String getAction() {
        return action;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public void setAction(String action) {
        this.action = action;
    }
}
