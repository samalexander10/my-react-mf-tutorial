// src/main/java/com/example/trades/TradeController.java
package com.example.trades;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;

import java.util.List;

@RestController
public class TradeController {

    @CrossOrigin(origins = {
    	"http://localhost:5173",
    	"http://localhost:5174",
    	"http://localhost:5175",
    	"http://localhost:5176"
    })
    @GetMapping("/trades")
    public Flux<Trade> getTrades() {
        List<Trade> trades = List.of(
                new Trade(1L, "AAPL", 100, "BUY"),
                new Trade(2L, "GOOG", 50, "SELL"),
                new Trade(3L, "TSLA", 10, "BUY"),
                new Trade(4L, "MSFT", 20, "SELL"));

        return Flux.fromIterable(trades);
    }
}
