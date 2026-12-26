"""Yahoo Finance symbol mapping for supported market instruments."""

from quant_engine.domain.market_catalog import INDEX_OPTIONS_WATCHLIST

VIX_TICKER = "^INDIAVIX"

TICKERS_BY_SYMBOL = {
    **{
        instrument.symbol: ticker
        for instrument, ticker in zip(
            INDEX_OPTIONS_WATCHLIST,
            ("^NSEI", "^NSEBANK", "^BSESN"),
            strict=True,
        )
    },
    "VIX": VIX_TICKER,
}
