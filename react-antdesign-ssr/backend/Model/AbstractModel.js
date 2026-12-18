const isEmpty = obj => Object.keys( obj ).length === 0,

      DEFAULT_SEARCH_PARAMS = {
        pageSize: 10,
        current: 1,
        sortField: "id",
        sortOrder: "DESC"
      },

      // Values come from the query string
      toPositiveInt = ( value, fallback ) =>
        Number.isSafeInteger( Number( value ) ) && Number( value ) > 0 ? Number( value ) : fallback;



export default class AbstractModel {

  constructor( connector ) {
    this.query = connector.query;
    // Columns allowed in ORDER BY and WHERE. Identifiers can't be bound as parameters
    this.columns = [];
  }

  async remove( id ){
    await this.query( `DELETE FROM \`${ this.table }\` WHERE id = ? LIMIT 1`, [ parseInt( id, 10 ) ] );
  }

  async find( id ){
    const res = await this.query( `SELECT * FROM \`${ this.table }\` WHERE id = ? LIMIT 1`, [ parseInt( id, 10 ) ] );
    return res ? res.shift() : null;
  }

  async findAll( rawParams ){
    const params = { ...DEFAULT_SEARCH_PARAMS, ...rawParams },
          orderLimit = this.buildOrderLimitQuery( params ),
          filters = rawParams.filter ? JSON.parse( rawParams.filter ) : {},
          // As strings, because MySQL casts the column when it's compared to a number (name = 0 matches "foo")
          filterValues = Object.values( filters ).map( String );

    const [ fetch ] = typeof( filters ) !== "object" || isEmpty( filters )
            ? await this.query( `SELECT COUNT(*) as total FROM \`${ this.table }\`` )
            : await this.query( `SELECT COUNT(*) as total FROM \`${ this.table }\` WHERE ${ this.filtersToSql( filters ) }`, filterValues ),

          rows = typeof( filters ) !== "object" || isEmpty( filters )
            ? await this.query( `SELECT * FROM \`${ this.table }\` ${ orderLimit }` )
            : await this.query( `SELECT * FROM \`${ this.table }\` WHERE ${ this.filtersToSql( filters ) } ${ orderLimit }`, filterValues );

    return {
      total: fetch.total,
      rows
    };
  }

  buildOrderLimitQuery( params ) {
    const chunks = [];
    chunks.push( this.columns.includes( params.sortField )
        ? ` ORDER by \`${ params.sortField }\` ${ params.sortOrder === "DESC" ? "DESC" : "ASC" }`
          // id breaks ties, otherwise rows with the same value can move between pages
          + ( params.sortField === "id" ? "" : ", `id` DESC" )
        : ` ORDER by \`id\` DESC` );
    const current = toPositiveInt( params.current, DEFAULT_SEARCH_PARAMS.current ),
          pageSize = toPositiveInt( params.pageSize, DEFAULT_SEARCH_PARAMS.pageSize ),
          // Above the safe range numbers are printed as 1e+21, which is not valid in LIMIT
          offset = Math.min( ( current - 1 ) * pageSize, Number.MAX_SAFE_INTEGER );
    chunks.push( ` LIMIT ${ offset }, ${ pageSize }` );
    return chunks.join( " " );
  }

  filtersToSql( filters ) {  
    return Object.keys( filters ).reduce(( carry, key ) => {
      if ( !this.columns.includes( key ) ) {
        throw new Error( `Unknown filter column: ${ key }` );
      }
      carry.push( `\`${ key }\` = ?` );
      return carry;
    }, [] ).join( " AND " );
  }

}
