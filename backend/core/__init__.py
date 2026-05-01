import pymysql


pymysql.install_as_MySQLdb()

try:
	from django.template.context import BaseContext, Context
except Exception:
	BaseContext = None
else:
	def _safe_basecontext_copy(self):
		duplicate = object.__new__(self.__class__)
		duplicate.__dict__ = self.__dict__.copy()
		if hasattr(duplicate, 'dicts'):
			duplicate.dicts = self.dicts[:]
		return duplicate


	def _safe_context_copy(self):
		duplicate = _safe_basecontext_copy(self)
		duplicate.render_context = _safe_basecontext_copy(self.render_context)
		return duplicate


	BaseContext.__copy__ = _safe_basecontext_copy
	Context.__copy__ = _safe_context_copy