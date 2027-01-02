"""QuantAI's supported index-option instruments."""

from dataclasses import dataclass


@dataclass(frozen=True)
class IndexOptionsInstrument:
    symbol: str
    name: str
    strike_step: int
    lot_size: int
    expiry_weekday: int
    is_monthly_expiry: bool = False


INDEX_OPTIONS_WATCHLIST = (
    IndexOptionsInstrument("NIFTY", "NIFTY 50", 50, 75, 1, False),
    IndexOptionsInstrument("BANKNIFTY", "NIFTY BANK", 100, 30, 1, True),
    IndexOptionsInstrument("SENSEX", "BSE SENSEX", 100, 20, 3, False),
)
